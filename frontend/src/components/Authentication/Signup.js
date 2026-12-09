
import { Button } from "@chakra-ui/button";
import { FormControl, FormLabel } from "@chakra-ui/form-control";
import { Input, InputGroup, InputRightElement } from "@chakra-ui/input";
import { VStack } from "@chakra-ui/layout";
import { useToast } from "@chakra-ui/toast";
import axios from "axios";
import { useState } from "react";
import { useHistory } from "react-router";

const Signup = () => {
  const [show, setShow] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmpassword, setConfirmpassword] = useState("");
  const [password, setPassword] = useState("");
  const [pic, setPic] = useState("");
  const [picLoading, setPicLoading] = useState(false);

  const toast = useToast();
  const history = useHistory();

  const handleClick = () => setShow(!show);

  // Exibe mensagens de validação
  const showToast = (message, status = "warning") => {
    toast({
      title: message,
      status,
      duration: 5000,
      isClosable: true,
      position: "bottom",
    });
  };

  // Validação dos campos antes do cadastro
  const validateForm = () => {
    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !confirmpassword
    ) {
      showToast("Please Fill all the Fields");
      return false;
    }

    // Nome deve possuir pelo menos 3 caracteres
    if (name.trim().length < 3) {
      showToast("Name must have at least 3 characters");
      return false;
    }

    // Verifica o formato do e-mail
    // OBS retirar se não for validar email de acordo com BUG01
    // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // if (!emailRegex.test(email.trim())) {
    //   showToast("Please enter a valid email address");
    //   return false;
    // }

    // Senha deve possuir pelo menos 6 caracteres
    // OBS retirar se não for validar senha de acordo com BUG03
    if (password.length < 6) {
      showToast("Password must have at least 6 characters");
      return false;
    }

    // Senha deve conter pelo menos uma letra e um número
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);

    if (!hasLetter || !hasNumber) {
      showToast("Password must contain letters and numbers");
      return false;
    }

    // Senha e confirmação devem ser iguais
    if (password !== confirmpassword) {
      showToast("Passwords Do Not Match");
      return false;
    }

    return true;
  };

  const submitHandler = async () => {
    if (!validateForm()) return;

    setPicLoading(true);

    try {
      const config = {
        headers: {
          "Content-type": "application/json",
        },
      };

      const { data } = await axios.post(
        "/api/user",
        {
          name: name.trim(),
          email: email.trim(),
          password,
          pic,
        },
        config
      );

      showToast("Registration Successful", "success");


      setPicLoading(false);

      // BUG02 indica que deveria redicerionar pra fazer login
      // se for isso, tem q tirar do localstorage e ajustar o .push
      localStorage.setItem("userInfo", JSON.stringify(data));
      history.push("/chats");

    } catch (error) {
      const message =
        error.response?.data?.message || "Error Occured!";

      showToast(message, "error");
      setPicLoading(false);
    }
  };

  const postDetails = (pics) => {
    if (!pics) {
      showToast("Please Select an Image!");
      return;
    }

    if (pics.type === "image/jpeg" || pics.type === "image/png") {
      setPicLoading(true);

      const data = new FormData();
      data.append("file", pics);
      data.append("upload_preset", "chat-app");
      data.append("cloud_name", "piyushproj");

      fetch(
        "https://api.cloudinary.com/v1_1/piyushproj/image/upload",
        {
          method: "post",
          body: data,
        }
      )
        .then((res) => res.json())
        .then((data) => {
          setPic(data.url.toString());
          setPicLoading(false);
        })
        .catch((err) => {
          console.log(err);
          setPicLoading(false);
        });
    } else {
      showToast("Please Select an Image!");
    }
  };

  return (
    <VStack spacing="5px">

      <FormControl id="first-name" isRequired>
        <FormLabel>Name</FormLabel>
        <Input
          data-cy="signup-name"
          placeholder="Enter Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </FormControl>

      <FormControl id="email" isRequired>
        <FormLabel>Email Address</FormLabel>
        <Input
          data-cy="signup-email"
          type="email"
          placeholder="Enter Your Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </FormControl>

      <FormControl id="password" isRequired>
        <FormLabel>Password</FormLabel>
        <InputGroup size="md">
          <Input
            data-cy="signup-password"
            type={show ? "text" : "password"}
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <InputRightElement width="4.5rem">
            <Button data-cy="toggle-password-visibility" h="1.75rem" size="sm" onClick={handleClick}>
              {show ? "Hide" : "Show"}
            </Button>
          </InputRightElement>
        </InputGroup>
      </FormControl>

      <FormControl id="confirm-password" isRequired>
        <FormLabel>Confirm Password</FormLabel>
        <InputGroup size="md">
          <Input
            data-cy="signup-confirm-password"
            type={show ? "text" : "password"}
            placeholder="Confirm password"
            value={confirmpassword}
            onChange={(e) => setConfirmpassword(e.target.value)}
          />

          <InputRightElement width="4.5rem">
            <Button data-cy="toggle-password-visibility" h="1.75rem" size="sm" onClick={handleClick}>
              {show ? "Hide" : "Show"}
            </Button>
          </InputRightElement>
        </InputGroup>
      </FormControl>

      <FormControl id="pic">
        <FormLabel>Upload your Picture</FormLabel>
        <Input
          type="file"
          p={1.5}
          accept="image/*"
          onChange={(e) => postDetails(e.target.files[0])}
        />
      </FormControl>

      <Button
        data-cy="signup-button"
        colorScheme="blue"
        width="100%"
        style={{ marginTop: 15 }}
        onClick={submitHandler}
        isLoading={picLoading}
      >
        Sign Up
      </Button>

    </VStack>
  );
};

export default Signup;
