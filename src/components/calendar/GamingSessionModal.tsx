import React, { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@nextui-org/react";
import OutlineButton from "../buttons/OutlineButton";

interface GamingSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GamingSessionModal: React.FC<GamingSessionModalProps> = ({
  isOpen,
  onClose,
}) => {
  return (
    <div className="flex w-full h-full justify-center items-center">
      <Modal
        size="md"
        isOpen={isOpen}
        onClose={onClose}
        placement="center"
        hideCloseButton
        classNames={{
          wrapper: "px-64",
          body: "py-6",
          backdrop: "bg-[#292f46]/50 backdrop-opacity-40",
          base: "py-6 px-6 bg-black bg-opacity-70 shadow-xl backdrop-blur rounded-xl text-[#a8b0d3]",
          header: "border-b-[1px] border-[#292f46]",
          footer: "border-t-[1px] border-[#292f46]",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1 text-neonGreen text-xl">
                Create new session
              </ModalHeader>
              <ModalBody>
                <div className="flex flex-row justify-between items-start">
                  <div className="flex flex-col gap-4">
                    <p>Start Time</p>
                    <div className="flex flex-row gap-4 items-center">
                      <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
                      <p>:</p>
                      <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <p>End Time</p>
                    <div className="flex flex-row gap-4 items-center">
                      <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
                      <p>:</p>
                      <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      id="remember"
                      type="checkbox"
                      className="appearance-none w-5 h-5 border-2 rounded-sm border-mediumGrey bg-transparent checked:border-none checked:bg-green"
                    />
                    <label htmlFor="some_id">Repeat Weekly</label>
                  </div>
                </div>
                <div className="my-8 space-y-4">
                  <p>Add note</p>
                  <textarea className="w-full h-10 rounded border-mediumGrey border-2 bg-transparent px-2" />
                </div>
              </ModalBody>
              <ModalFooter>
                <OutlineButton color="danger" onPress={onClose}>
                  Notify Friends
                </OutlineButton>
                <OutlineButton color="primary" onPress={onClose}>
                  Close
                </OutlineButton>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default GamingSessionModal;
